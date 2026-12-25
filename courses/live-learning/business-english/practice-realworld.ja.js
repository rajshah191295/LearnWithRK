/* English for Japanese Speakers track: "Check yourself" quizzes and "What would you do?" tasks for the Real world lessons.
 * All sentences are original; names and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'be-incident': {
    quiz: [
      { q: '原因が分からなくても、最初の障害報告に入れるべきものは？', o: ['原因の推測', '状況、影響、対応内容、次回の報告時刻', '長いおわびだけ', '原因が分かるまで何も出さない'], a: 1,
        why: '早く出しましょう：<b>状況、影響、対応、次回の報告</b>。顧客は計画を立てるための事実を必要としています。' },
      { q: 'エラーは 14:05 JST に始まりました。UTC を使う顧客には何と書きますか？', o: ['14:05 UTC', '23:05 UTC', '05:05 UTC', '09:05 UTC'], a: 2,
        why: 'JST は UTC+9 なので、14:05 − 9時間 = <b>05:05 UTC</b>。' },
      { q: '“Checkout <b>has been working</b> normally since 05:45 UTC” は読み手に何を伝えますか？', o: ['05:45 に直り、今も動いている。', '05:45 から動く予定。', '05:45 に止まった。', '05:45 だけ動いた。'], a: 0,
        why: '<b>since</b> を伴う現在完了形は、その時点から始まり今も続いていることを表します。' },
      { q: 'レッスンでは、エラーは 14:05 から 14:45 JST まで続きました。影響をどう報告しますか？', o: ['45分', '5分', '1時間', '40分'], a: 3,
        why: '14:45 − 14:05 = <b>40分</b>（05:05〜05:45 UTC）。' }
    ],
    tryit: {
      task: '<b>最初の報告を書きましょう。</b>09:10 JST、顧客のアプリでログインの約30%が失敗しています。原因はまだ不明です。顧客はロンドン（冬は GMT）にいます。次回の報告を30分後として、今すぐ出せる報告を書いてください。',
      hint: '状況、数字での影響、対応内容、次回の報告時刻。JST を UTC に換算します（9時間引く）。',
      solution: [
        '# 解答例',
        'Investigating',
        'Since 00:10 UTC, about 30% of logins have been',
        'failing. We are investigating the cause.',
        'Next update by 00:45 UTC.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'be-offshore': {
    quiz: [
      { q: 'なぜ “Make the search fast” は弱い要件なのですか？', o: ['短すぎる。', '“search” という単語を使っている。', '数字がないと “fast” は誰もテストできない。', '日本語で書くべき。'], a: 2,
        why: '要件は<b>テスト可能</b>でなければなりません：「95% のリクエストで0.5秒未満」はテストできますが、“fast” はできません。' },
      { q: '要件文書で<b>SHOULD</b>はどういう意味ですか？', o: ['正当な理由がない限り期待される', '絶対に必須', '禁止', 'まったく重要でない'], a: 0,
        why: 'RFC 2119 の定義：MUST = 必須、<b>SHOULD = 正当な理由がない限り期待される</b>、MAY = 任意。' },
      { q: 'オフショアチーム向けに “ASAP” を書き直すなら、最も良いのは？', o: ['As soon as you can, please.', 'Very urgent!!', 'Soon.', 'By Friday 15:00 JST (06:00 UTC).'], a: 3,
        why: '日付、時刻、タイムゾーンがあれば推測の余地がありません。' },
      { q: '“Given … when … then …” の役割は？', o: ['あいさつの形式', '作業がいつ完了かを示す受け入れテスト', '会議の議題', 'ノーと言う方法'], a: 1,
        why: 'Given / When / Then は<b>テスト</b>を表します：状況、操作、期待する結果です。' }
    ],
    tryit: {
      task: '<b>チケットを書き直しましょう。</b>“The export should be quick and the file should look nice, like Excel. Please do it ASAP.” MUST / SHOULD / MAY を使ったテスト可能な要件、期限、受け入れテスト1つに書き直してください。',
      hint: '何行でどれくらい速く？“nice” とは（列、形式）？“like Excel” とは？実際の日付を書きます。',
      solution: [
        '# 解答例',
        'Export MUST finish in under 10 seconds',
        '  for 50,000 rows.',
        'The file SHOULD be .xlsx with a header row',
        '  and dates as YYYY-MM-DD.',
        'The export MAY keep the column widths.',
        'Deadline: Friday 15:00 JST (06:00 UTC).',
        'Given 50,000 orders, when I click Export,',
        '  then an .xlsx file downloads in under 10 s.'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'be-present': {
    quiz: [
      { q: 'グローバルな聞き手に最も良い冒頭の一文は？', o: ['Sorry for my poor English.', 'Today I’ll show why we should move to the new API, in three points.', 'Um, so, let me start.', 'This presentation is not very good.'], a: 1,
        why: '<b>メッセージと道筋</b>から始めます。おわびは始める前から信頼を下げます。' },
      { q: 'メッセージを伝えるスライドタイトルはどれ？', o: ['Cost', 'Cost overview', 'Some numbers', 'The new API cuts hosting cost by 30%'], a: 3,
        why: '<b>メッセージタイトル</b>は要点を含む完全な文なので、忙しい読み手はタイトルだけで理解できます。' },
      { q: 'ホスティング費用が月 ¥1,200,000 から ¥840,000 に下がります。削減率は？', o: ['30%', '36%', '70%', '24%'], a: 0,
        why: '(1,200,000 − 840,000) / 1,200,000 = 360,000 / 1,200,000 = <b>30%</b>.' },
      { q: 'Q&A で質問の答えが分かりません。何と言いますか？', o: ['数字を推測する。', '何も言わない。', 'I don’t have that figure with me. I’ll check and email you by Friday.', 'That’s not my job.'], a: 2,
        why: '分からないと言い、<b>日付つきでフォローアップを約束</b>します。間違った数字は、少し待たせるより悪いです。' }
    ],
    tryit: {
      task: '<b>5分の報告を計画しましょう。</b>海外の上司に、決済テスト10件中2件が失敗しているため、モバイルアプリのリリースを3月1日から3月15日に延期すると伝えます。冒頭の一文、3つのサインポスト、メッセージタイトル1つ、締めの依頼、そして “Will this delay cost us money?”（まだ分からない）への Q&A の答えを1つ書いてください。',
      hint: 'メッセージから始め、First / Moving on to / Finally / To sum up を使います。タイトルは完全な文に。Q&A では日付つきでフォローアップを約束します。',
      solution: [
        '# 解答例',
        'Open: Today I’ll explain why the app release moves',
        '  to 15 March, in three points.',
        'First, the problem · Moving on to the fix ·',
        '  Finally, the new plan · To sum up, …',
        'Title: 2 of 10 payment tests still fail',
        'Ask: We’re asking you to approve 15 March today.',
        'Q&A: I don’t have that number yet. I’ll check',
        '  with finance and email you by Thursday.'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
