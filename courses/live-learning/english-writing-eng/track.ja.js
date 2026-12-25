/* English Writing for Engineers track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons. Example texts are original; people, companies and figures are fictional. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'すべてのメッセージ',
      rows: [
        ['結論を先に(BLUF)', '依頼か結論が先 → 理由(数字で)→ 詳細とリンク'],
        ['平易な言葉', 'in order to → to · at this point in time → now · due to the fact that → because · is able to → can'],
        ['1 文に 1 つの考え', '15〜20 語程度。長い文は “and” で分ける'],
        ['能動態', '“The file was changed” ではなく “Ana changed the file in PR #482”'],
        ['最終チェック', '読み手は 1 文読めば動ける? 誰が、何を、いつまでに?']
      ]
    },
    {
      h: 'コミットとプルリクエスト',
      rows: [
        ['コミットの件名', '命令形、50 文字程度、ピリオドなし: “Add retry limit to payment webhook”'],
        ['命令形テスト', '“If applied, this commit will …” + 件名'],
        ['コミットの本文', '空行、72 文字程度で折り返し。何が壊れ、なぜで、修正は何をするか。Fixes: TCK-…'],
        ['PR のタイトル', '動詞 + 何を + チケット: “Add retry limit to payment webhook (TCK-3150)”'],
        ['PR のセクション', 'Summary · Why · Testing(実行内容 + 結果)· Risk · rollback · Review guide'],
        ['PR テンプレート', 'セクションを .github/pull_request_template.md に保存(GitHub)']
      ]
    },
    {
      h: 'チケット、数字、日付',
      rows: [
        ['バグのタイトル', '領域: 何が失敗するか when(条件): “Login: HTTP 500 when the email contains +”'],
        ['バグの項目', '環境 · 正確な値の番号付き手順 · 期待結果と実際の結果 · 根拠 · 重大度'],
        ['重大度と優先度', '重大度 = 影響の深刻さ · 優先度 = チームが直す早さ'],
        ['数字', '“Faster” → p95 840 ms → 210 ms (4×) · “many” → 1,240 users (3.1%)'],
        ['日付', 'ISO 8601 + 曜日: 2027-03-04 (Thu)。03/04 は 3 月 4 日(米国、日本)にも 4 月 3 日(英国)にも読める'],
        ['時刻', '必ずタイムゾーンを: 10:00 JST(UTC+9)= 01:00 UTC。IST = UTC+5:30']
      ]
    },
    {
      h: 'ドキュメントと意思決定',
      rows: [
        ['ADR', 'Title · Status · Context · Options · Decision(“We will…”)· Consequences(+ と −)'],
        ['決定が変わったら', '古い ADR は書き換えない: 新しい ADR を書き、古いほうを Superseded にする'],
        ['ドキュメントの 4 種類', 'チュートリアル(学ぶ)· ハウツー(作業)· リファレンス(事実)· 解説(なぜ)'],
        ['README', '名前 + 1 行 · 期待される出力つきのクイックスタート · 詳しいドキュメントへのリンク'],
        ['Steps', '番号付き、1 ステップ 1 操作、成功時の見え方を示す']
      ]
    },
    {
      h: 'トーン、障害、引き継ぎ',
      rows: [
        ['ヘッジの数', '“maybe / perhaps / I think” の重ねがけを削り、“I recommend X because Y” と言う'],
        ['確度', 'will = 確実 · should = 見込み · may / might = 可能性'],
        ['責めない', '人ではなくコードや仕組みを描写する'],
        ['依頼', '“ASAP” ではなく “Could you … by 15:00 JST? It blocks today’s release.”'],
        ['障害の更新', 'ステータス · 影響 · 分かっていること · 次回更新 HH:MM + タイムゾーン'],
        ['引き継ぎメモ', 'Done · Next · Blocked(誰に)· Decision(選択肢、案、デフォルト + 時刻)']
      ]
    },
    {
      h: '日本語の習慣 → 明確な英語',
      rows: [
        ['対応しました taiō shimashita', '“I handled it” → 行動を書く: “I fixed the login timeout in PR #512.”'],
        ['ご確認お願いします go-kakunin onegaishimasu', '“Please confirm” → 何を、いつまでに: “Could you review PR #512 by Fri 17:00 JST?”'],
        ['検討します kentō shimasu', '“We will consider it” → 決定日: “We will decide by Wed and reply here.”'],
        ['〜の件 … no ken', '“About the matter of…” → 件名に話題 + 依頼'],
        ['念のため nen no tame', '“Just in case” → 本当の理由: “the migration cannot be undone”'],
        ['遅くなってすみません', '“Sorry for being late” → “Thanks for waiting.”']
      ]
    }
  ],
  project: {
    title: 'ひどい 1 週間を書き直す',
    intro: '架空の会社 PaperKite の、ある散々な 1 週間の文章を受け取ります: コミット、PR、バグチケット、障害の投稿、終業時の引き継ぎ。別のタイムゾーンの読み手が 1 つも質問せずに動けるよう、5 つすべてを英語で書き直してください。',
    steps: [
      '<b>スターターを読む。</b>5 つの文章それぞれについて、読み手が聞かざるをえない質問(誰が、何を、なぜ、いつまでに、どう確かめる)を書き出します。',
      '<b>コミット。</b>50 文字程度の命令形の件名、空行、理由を書いた本文、チケットのリンクに書き直します。',
      '<b>プルリクエスト。</b>タイトル(動詞 + 何を + チケット)と 5 つのセクション(Summary、Why、Testing、Risk · rollback、Review guide)を書きます。',
      '<b>バグチケット。</b>タイトルの型と項目を使います: 環境、正確な値の番号付き手順、期待結果、実際の結果、根拠、重大度。',
      '<b>障害の投稿。</b>影響と次回更新時刻つきの更新を 2 つ(Investigating、Identified)書き、ポストモーテムを 3 行: 数字での影響、ブレームレスな根本原因、担当者と期日つきのアクションアイテム 1 つ。',
      '<b>引き継ぎ。</b>Done、Next、Blocked、Decision を書きます。決定にはデフォルトと時刻を付けます。',
      '<b>チェック。</b>すべての文章にチートシートのチェックをかけます: 結論が先、平易な言葉、数字、ISO の日付、タイムゾーン、責めない。'
    ],
    starter: [
      '# スターター: PaperKite のひどい 1 週間(すべて架空)',
      '',
      'COMMIT:   "fixed stuff with the coupons, it was broken for some people"',
      '          (facts: coupon codes in lower case were rejected; code now compares',
      '           case-insensitively; TCK-5120)',
      '',
      'PR #702:  title "coupon fix", empty description',
      '          (facts: same change; 3 new unit tests; tested 50 real codes on staging,',
      '           all accepted; risk: codes that differ only by case now match; revert to undo)',
      '',
      'TICKET:   "Coupons dont work!!! customers angry"',
      '          (facts: production, build 2027.03.01-2; code "spring10" rejected,',
      '           "SPRING10" accepted; 64 support emails since 09:00 JST)',
      '',
      'INCIDENT: "some problems with checkout, looking"',
      '          (facts: 11:02 JST coupon step returns errors for all users; cause found',
      '           11:20 JST: a rules file failed to load after deploy; fixed 11:41 JST;',
      '           420 of 7,000 checkouts failed)',
      '',
      'HANDOFF:  "coupon thing mostly ok now, ping me"',
      '          (facts: fix merged and deployed 11:41 JST; next: add a test for the rules',
      '           file load; blocked: marketing must confirm if old codes stay valid',
      '           (asked Mika, TCK-5131); decision: expire old codes on 2027-03-31 or keep',
      '           them? you suggest 2027-03-31)'
    ].join('\n'),
    done: [
      'コミットの件名は命令形で 50 文字以内、空行があり、本文に理由が書かれている',
      'PR に「動詞 + 何を + チケット」のタイトルと 5 つのセクションがあり、テスト結果が数字で書かれている',
      'バグチケットに型どおりのタイトル、正確な値の番号付き手順、期待結果と実際の結果、根拠がある',
      '障害の更新それぞれに影響と JST つきの次回更新時刻があり、ポストモーテムにブレームレスな根本原因と担当者・期日つきのアクションアイテムがある',
      '障害の数字が正しい: 39 分(11:02–11:41 JST)、チェックアウトの 6.0%(7,000 件中 420 件)',
      '引き継ぎに Done、Next、Blocked、デフォルトと時刻つきの Decision がある',
      'すべての日付が ISO(YYYY-MM-DD)で、すべての時刻にタイムゾーンがある'
    ],
    stretch: [
      'PR のセクションを、使っているリポジトリの実際の .github/pull_request_template.md にする。',
      'クーポンの決定(古いコードを失効させるか残すか)について、選択肢と結果を含む短い ADR を書く。',
      '障害について顧客向けのステータスページの投稿を、社内用語なしで 3 文で書く。',
      '書き直した文章の 1 つを東京チーム向けに自然な日本語に訳し、それぞれの版にどんな事実が必要かを比べる。'
    ]
  }
};
