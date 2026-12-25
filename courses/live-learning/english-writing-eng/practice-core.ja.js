/* English Writing for Engineers track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lessons (core.js). People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ewr-reader-first': {
    quiz: [
      { q: '<b>BLUF</b> では最初の文に何を書く?', o: ['親しみのある挨拶と少しの背景', '依頼または結論', '試したことの時系列すべて', 'チケットへのリンク'], a: 1,
        why: 'Bottom line up front(結論を先に): 読み手はまず何をすべきか、何が結論かを知ります。背景やリンクも書きますが、後です。' },
      { q: 'レッスンでは依頼が <b>5</b> 文目から <b>1</b> 文目に移り、語数は 49 から 37 になりました。いちばんの効果は?', o: ['メッセージがより丁寧になった', '文法が簡単になった', '読み手が 1 文読めば動ける', 'チケットのリンクが不要になった'], a: 2,
        why: '短いのも良いですが、本当の効果は位置です。1 行目で読むのをやめた人も、依頼と期限は分かります。' },
      { q: 'レッスンにいちばん沿った書き出しはどれ?', o: ['Hi team, hope you are well!', 'So yesterday I was looking at the logs and…', 'Quick update on a few things.', 'Could you approve the DB upgrade by 16:00 JST today?'], a: 3,
        why: '依頼、対象、タイムゾーン付きの期限が書かれています。ほかは要点を探すために読み続けさせます。' },
      { q: '依頼 → 理由 → 詳細 の型の<b>2 番目</b>は?', o: ['なぜ重要か(できれば数字で)', '試した手順をすべて順番に', '迷惑をかけたことへのお詫び', '関係者全員の一覧'], a: 0,
        why: '依頼のあとに理由を 1 行(例 “2.4% of payments fail”)書くと、読み手は判断できます。詳細と経緯は最後です。' }
    ],
    tryit: {
      task: '<b>忙しいリーダー向けに書き直す。</b>“Hi Mei, this morning I was testing the new search page and I noticed that on mobile the filters sometimes do not load. I checked with Ken and he thinks it is the CDN cache. We could purge it but that needs your OK. Can you approve a cache purge before the 15:00 JST launch?” 依頼を先に、次に理由、次に詳細の順で、3 文以内の英語にしてください。',
      hint: '最初の文は “Mei, could you approve…” で始め、期限を入れます。2 文目で影響、3 文目で根拠を書きます。',
      solution: [
        'Mei, could you approve a CDN cache purge before the 15:00 JST launch?',
        'On mobile, the search filters sometimes fail to load, and Ken traced it to stale cached files.',
        'The purge takes a few minutes and has no user impact; notes are in the ticket.'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'ewr-plain-words': {
    quiz: [
      { q: '<b>“due to the fact that”</b> の平易な言い方は?', o: ['because', 'owing to the reason', 'as a result of the fact', 'in view of'], a: 0,
        why: '“Because” なら 1 語で同じ働きをします。ほかは形の違う水増しにすぎません。' },
      { q: 'レッスンの 5 つの言い換えで、<b>37</b> 語の文から <b>14</b> 語を削りました。分割する前に残った語数は?', o: ['21', '22', '23', '27'], a: 2,
        why: '37 − 14 = 23。“and” で分けてさらに 1 語減り、2 文で 22 語になりました。' },
      { q: '<b>能動態</b>の文はどれ?', o: ['The cache was cleared.', 'The release was delayed by the outage.', 'Mistakes were made.', 'Ken cleared the cache at 09:10 JST.'], a: 3,
        why: '主語(Ken)が動作をしています。ほかは行為者を隠すか後ろに回すので、誰がしたのか分かりません。' },
      { q: '受動態を使ってよいのはどんなとき?', o: ['責任を避けたいとき', '行為者が不明、または重要でないとき', '技術文書では常に', '決してない。常に誤り'], a: 1,
        why: '“Backups are encrypted at rest” は問題ありません。誰が暗号化するかは読み手にとって重要でないからです。問題なのは、誰が動くべきかを隠すことです。' }
    ],
    tryit: {
      task: '<b>水増しを削る。</b>次の文を書き直してください: “At this point in time, it is necessary for us to make a decision with regard to the migration, and due to the fact that the vendor is able to support only one version, we should utilize version 3.” 短い 2 文の英語を目指しましょう。',
      hint: '言い換え: at this point in time → now、it is necessary for us to → we must、make a decision with regard to → decide on、due to the fact that → because、is able to → can、utilize → use。',
      solution: 'We must decide on the migration now. Because the vendor can support only one version, we should use version 3.',
      lang: 'notes'
    }
  },
  'ewr-commit-messages': {
    quiz: [
      { q: 'レッスンの慣習に沿った件名はどれ?', o: ['Fixed login bug.', 'login', 'Escape special characters in login password check', 'This commit fixes a problem where some users could not log in to the site'], a: 2,
        why: '命令形、50 文字程度(ここでは 49)、変更内容を書き、ピリオドなし。1 つ目は過去形でピリオド付き、最後は長すぎます。' },
      { q: '<b>“If applied, this commit will …”</b> テストで何を確かめる?', o: ['件名が命令形になっているか', 'テストが通るか', 'チケットがリンクされているか', '本文が 72 文字で折り返されているか'], a: 0,
        why: '良い件名はこの文を完成させます: “If applied, this commit will <i>add retry limit</i>.” “Added” や “Adds” は当てはまりません。' },
      { q: 'コミットメッセージの<b>本文</b>に書くべきことは?', o: ['変更した全ファイルの一覧', '変更が必要だった理由と、変更が何をするか', '作成者の名前と日付', '差分の全体'], a: 1,
        why: 'ファイル、作成者、日付は git がすでに記録しています。本文では何が壊れ、なぜで、修正がどう働くかを説明します。' },
      { q: '件名と本文の間に必要なものは?', o: ['ダッシュ', '件名末尾のピリオド', '何もいらない', '空行'], a: 3,
        why: 'git のツールは 1 行目を件名として扱い、本文の前に空行があることを前提にしています。空行がないと行がつながってしまうことがあります。' }
    ],
    tryit: {
      task: '<b>このコミットを書き直す。</b>件名: “updated the code so now the export doesnt crash anymore when there are more than 10000 rows (was memory issue)”。50 文字程度以内の命令形の件名、空行、理由を書いた短い本文を英語で書いてください。チケットは TCK-4021 です。',
      hint: '“Stream” や “Fix” のような動詞で始めます。原因(全行をメモリに読み込んでいた)と効果は本文に書きます。',
      solution: [
        'Stream CSV export rows instead of loading all',
        '',
        'Exports over 10,000 rows crashed with an out-of-memory',
        'error because every row was loaded before writing.',
        'Write rows in batches of 500 so memory stays flat.',
        '',
        'Fixes: TCK-4021'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
